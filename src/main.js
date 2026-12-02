import { walkable } from './collision.mjs';
import { moveOnFoot, faceAlong, gaitFrame, seatMotion } from './movement.mjs?v=032';
import { composeWalkingSheet, seatJoints, paintSeatPose, blendSeatIllustration } from './walking-art.js?v=036';
import { controls } from './controls.js?v=02';
import { environment } from './environment.js?v=025';
import { scenery, floorDetails } from './scenery.js';
import { bindInterface } from './interface.js?v=038';
import { readSave, writeSave } from './save.js?v=037';
import { islandSound } from './audio.js?v=022';

const asset = path => path;
const data = async path => {
  const response = await fetch(path,{cache:'no-cache'});
  if (!response.ok) throw new Error(path + ' · ' + response.status);
  return response.json();
};
const loading = document.querySelector('#loading');
const distance = (x,y,[px,py]) => Math.hypot(px-x,py-y);
const weatherNames = {sunny:'晴天',cloudy:'陰天',rain:'雨天'};
const isIndoors = scene => scene.id !== 'island' && scene.kind !== 'outdoor';

async function start() {
  if (!window.Phaser) throw new Error('找不到 Phaser 3');
  const [map, locations, residents, canopies, effects, decoration, roomIds] = await Promise.all([
    data('assets/maps/island.json'), data('assets/buildings/locations.json'),
    data('assets/characters/residents.json'), data('assets/plants/canopies.json'),
    data('assets/animations/ambient.json'), data('assets/scenery/island.json'), data('assets/interiors/rooms.json')
  ]);
  const [rooms, profiles] = await Promise.all([
    Promise.all(roomIds.map(id => data('assets/interiors/' + id + '.json'))),
    Promise.all([...new Set(residents.map(r => r.sprite))].map(async path => [path,await data(path)]))
  ]);
  const roomById = new Map(rooms.map(room => [room.id,room]));
  const characters = new Map(profiles);
  const bears = residents.filter(r => r.playable).map(bear => ({...bear,portrait:asset(bear.portrait)}));
  const state = readSave();
  const sound = islandSound();
  const roomInitial = roomById.get(state.room);
  const exitById = new Map(rooms.filter(room => room.exit)
    .map(room => [room.id,{name:'出入口',label:'回到島上',point:room.exit,kind:'exit'}]));
  if (!bears.some(bear => bear.id === state.player)) state.player = null;
  map.id = 'island';
  const outdoorItems = decoration.props.filter(([type]) => type === 'bench' || type === 'post' || type === 'sign')
    .map(([type,x,y]) => type === 'bench' ?
      {name:'島邊長椅',label:'坐下休息',point:[x,y+5],seat:[x,y-5],seatView:'front',kind:'rest',
        text:'坐一會兒。遠處的帆船隨著海浪輕輕搖晃。'} :
      {name:type === 'post' ? '廣場郵筒' : '步道路標',label:'閱讀',point:[x,y-3],kind:'read',
        text:type === 'post' ? '今天的郵筒空空的。下次來，也許會有一封信。' : '沿著淺色步道可繞島一圈。環島路線記錄在市政廳。'});
  const restoreSound = scene => sound(state.sound,state.weather,isIndoors(scene.current));

  class Island extends Phaser.Scene {
    preload() {
      this.load.image('island','assets/maps/island.webp');
      for (const [i] of canopies.entries()) this.load.image('canopy-' + i,'assets/plants/canopy-' + i + '.webp');
      for (const [i, place] of locations.entries()) {
        if (place.art) this.load.image('building-' + i,place.art.image);
        if (place.groundPatch) this.load.image('ground-' + i,place.groundPatch.image);
      }
      for (const room of rooms) this.load.image('room-' + room.id,room.image);
      for (const [path,profile] of profiles) {
        if (profile.proceduralSteps) this.load.image(path,profile.image);
        else this.load.spritesheet(path,profile.image,{frameWidth:profile.frameWidth,frameHeight:profile.frameHeight});
        for (const image of Object.values(profile.seatIllustrations ?? {})) this.load.image(image,asset(image));
      }
      this.load.on('loaderror', file => {
        loading.textContent = '素材載入失敗 · ' + file.src;
      });
    }

    create() {
      if (!this.textures.exists('island') || !profiles.every(([path]) => this.textures.exists(path))) return;
      for (const [path,profile] of profiles) {
        if (!profile.proceduralSteps) continue;
        const sheet = composeWalkingSheet(this.textures.get(path).getSourceImage(),profile);
        this.textures.remove(path);
        this.textures.addSpriteSheet(path,sheet,{frameWidth:profile.frameWidth,frameHeight:profile.frameHeight});
      }
      this.current = map;
      this.sceneHeight = map.size[1];
      this.floorScale = 1;
      this.world = [];
      this.facing = 'down';
      this.position = {x:map.spawn[0],y:map.spawn[1]};
      this.shadow = this.add.ellipse(0,0,18,6,0x354535,0.37);
      this.player = this.add.sprite(0,0,profiles[0][0]);
      const {frameWidth,frameHeight} = profiles[0][1];
      this.seatCanvas = this.textures.createCanvas('seat-pose',frameWidth,frameHeight);
      this.seatedPlayer = this.add.image(0,0,'seat-pose').setVisible(false);
      const contact = this.textures.createCanvas('seat-contact',64,64);
      const brush = contact.context.createRadialGradient(32,32,0,32,32,31);
      brush.addColorStop(0,'rgba(52, 38, 30, .7)');
      brush.addColorStop(.5,'rgba(52, 38, 30, .48)');
      brush.addColorStop(1,'rgba(52, 38, 30, 0)');
      contact.context.fillStyle = brush;
      contact.context.fillRect(0,0,64,64);
      contact.refresh();
      this.seatShadow = this.add.image(0,0,'seat-contact').setVisible(false);
      this.marker = this.add.graphics().setDepth(900);
      this.selection = this.add.graphics().setDepth(901);
      this.route = this.add.graphics().setDepth(0.6).setVisible(false);
      this.route.lineStyle(3,0xfff5d2,0.8).beginPath();
      decoration.marathon.forEach(([x,y],i) => i ? this.route.lineTo(x,y) : this.route.moveTo(x,y));
      this.route.strokePath();
      this.route.lineStyle(1.2,0x9f5c42,0.83).beginPath();
      decoration.marathon.forEach(([x,y],i) => i ? this.route.lineTo(x,y) : this.route.moveTo(x,y));
      this.route.strokePath();
      this.showRoute = false;
      this.fit = this.fitZoom();
      this.inputState = controls(this);
      this.ui = bindInterface(state,bears,locations,{
        clearSelection:() => this.selection.clear(),
        interact:() => this.interact(),
        choose:id => {
          if (!bears.some(bear => bear.id === id)) return;
          state.player = id;
          this.ui.close();
          this.applyCharacter();
          this.renderPlayer(0,false);
          this.save();
        },
        save:() => this.save(),
        toggleRoute:() => {
          this.showRoute = !this.showRoute;
          this.route.setVisible(this.showRoute && this.current === map);
          return this.showRoute;
        }
      });
      this.animateEnvironment = environment(this,effects,state,() => this.save());
      let viewWidth = this.scale.width;
      let viewHeight = this.scale.height;
      this.scale.on('resize', () => {
        const camera = this.cameras.main;
        const centerX = camera.scrollX + viewWidth/2;
        const centerY = camera.scrollY + viewHeight/2;
        viewWidth = this.scale.width;
        viewHeight = this.scale.height;
        const previousFit = this.fit;
        this.fit = this.fitZoom();
        camera.setZoom(Phaser.Math.Clamp(camera.zoom * this.fit / previousFit,this.fit*0.92,Math.max(2.25,this.fit*2.8)));
        camera.centerOn(centerX,centerY);
      });
      const weather = document.querySelector('#weather');
      const audio = document.querySelector('#audio');
      this.soundUnlocked = false;
      weather.textContent = weatherNames[state.weather];
      audio.setAttribute('aria-pressed',String(state.sound));
      weather.onclick = () => {
        const names = Object.keys(weatherNames);
        state.weather = names[(names.indexOf(state.weather)+1)%names.length];
        weather.textContent = weatherNames[state.weather];
        this.save();
        if (state.sound && this.soundUnlocked) void restoreSound(this);
      };
      audio.onclick = async () => {
        this.soundUnlocked = true;
        state.sound = !state.sound;
        audio.setAttribute('aria-pressed',String(state.sound));
        const wanted = state.sound;
        if (wanted && !await restoreSound(this) && state.sound === wanted) {
          state.sound = false;
          audio.setAttribute('aria-pressed','false');
          this.ui.notify('這個瀏覽器目前無法播放環境音');
        } else if (!wanted) {
          void restoreSound(this);
        }
        this.save();
      };
      window.addEventListener('pointerdown', e => {
        if (e.target === audio) return;
        this.soundUnlocked = true;
        if (state.sound) void restoreSound(this);
      },{once:true});
      window.addEventListener('pagehide',() => this.save());
      document.addEventListener('visibilitychange',() => { if (document.hidden) this.save(); });
      this.openWorld(roomInitial ?? map,[state.x,state.y]);
      this.autosave = 0;
      loading.hidden = true;
      if (!state.player) this.ui.openPicker();
    }

    fitZoom() {
      return Math.min(this.scale.width / this.current.size[0],this.scale.height / this.sceneHeight);
    }

    followCenter(x,y,deadZone=0) {
      if (this.current === map) return [x,y];
      const camera = this.cameras.main;
      const width = this.current.size[0];
      const halfVisible = Math.min(width/2,camera.width/(2*camera.zoom));
      const center = camera.scrollX+camera.width/2;
      const target = Phaser.Math.Clamp(center,x-deadZone,x+deadZone);
      return [Phaser.Math.Clamp(target,halfVisible,width-halfVisible),this.sceneHeight/2];
    }

    applyCharacter() {
      const selected = bears.find(bear => bear.id === state.player) ?? bears[0];
      this.profile = characters.get(selected.sprite);
      const {origin,frameHeight,bodyHeight = frameHeight,displayWidth,displayHeight,idle} = this.profile;
      const roomHeight = this.current.characterHeight;
      const scale = roomHeight ? roomHeight / (displayHeight * bodyHeight / frameHeight) : 1;
      this.player.setTexture(selected.sprite,idle.down).setOrigin(...origin)
        .setDisplaySize(displayWidth*scale,displayHeight*scale);
      this.standingScale = [this.player.scaleX,this.player.scaleY];
      if (this.seatCanvas.width !== this.profile.frameWidth || this.seatCanvas.height !== frameHeight) {
        this.seatCanvas.setSize(this.profile.frameWidth,frameHeight);
        this.seatedPlayer.setSizeToFrame();
      }
      this.seatDrawn = null;
      const visibleHeight = bodyHeight*this.standingScale[1];
      this.seatShadow.setDisplaySize(visibleHeight*.64,visibleHeight*.19);
      this.shadow.setDisplaySize(18*scale,6*scale*this.floorScale);
      this.walkDistance = 0;
      for (const resident of this.walkers) {
        const visible = resident.data.id !== selected.id;
        resident.sprite.setVisible(visible);
        resident.shadow?.setVisible(visible);
      }
    }

    openWorld(destination, point) {
      if (destination !== map && !this.textures.exists('room-' + destination.id)) {
        this.ui.notify('這間房的插畫目前無法載入。');
        if (this.world.length) return;
        destination = map;
        point = map.spawn;
      }
      this.world.forEach(object => object.destroy());
      this.world = [];
      this.walkers = [];
      this.canopySprites = [];
      this.seat = null;
      this.current = destination;
      this.route.setVisible(this.showRoute && destination === map);
      const [width,height] = destination.size;
      const separateArea = destination !== map;
      const outdoors = destination.kind === 'outdoor';
      // Render the illustration at its native ratio and preserve authored floor coordinates.
      const art = separateArea ? this.textures.get('room-' + destination.id).getSourceImage() : null;
      this.sceneHeight = art ? width * art.height / art.width : height;
      this.floorScale = this.sceneHeight / height;
      const safe = point?.every(Number.isFinite) && walkable(destination,...point) ? point : destination.spawn;
      this.position = {x:safe[0],y:safe[1]};
      this.velocity = {x:0,y:0};
      const camera = this.cameras.main;
      this.ui.close();
      this.marker.clear();
      this.sceneEffects = {
        indoors:isIndoors(destination),
        floorScale:this.floorScale,
        ...(destination === map ? {...effects,windows:decoration.windows} : destination.ambient)
      };
      if (destination === map) {
        this.world.push(this.add.image(0,0,'island').setOrigin(0).setDisplaySize(width,height));
        this.world.push(floorDetails(this,map.roads));
        for (const [i,place] of locations.entries()) {
          if (place.groundPatch && this.textures.exists('ground-' + i)) {
            const {position,size} = place.groundPatch;
            this.world.push(this.add.image(...position,'ground-' + i).setOrigin(0).setDisplaySize(...size));
          }
          if (place.art && this.textures.exists('building-' + i)) {
            const {foot,size,origin = [0.5,1]} = place.art;
            this.world.push(this.add.image(...foot,'building-' + i).setOrigin(...origin).setDisplaySize(...size).setDepth(foot[1]));
          }
        }
        const decor = scenery(this,decoration);
        this.world.push(...decor.objects);
        this.sceneEffects.lamps = decor.lamps;
        this.canopySprites = canopies.map(([x,y,r],i) =>
          this.add.image(x,y,'canopy-' + i).setDisplaySize(r*2,r*2).setDepth(y+r));
        this.world.push(...this.canopySprites);
        this.walkers = residents.map(r => {
          const profile = characters.get(r.sprite);
          const sprite = this.add.sprite(...r.activity[0],r.sprite,profile.idle.down).setOrigin(...profile.origin)
            .setDisplaySize(profile.displayWidth*.83,profile.displayHeight*.83);
          const shadow = this.add.ellipse(...r.activity[0],15,5,0x354535,0.31);
          this.world.push(shadow,sprite);
          return {sprite,shadow,data:r,profile};
        });
        for (const {pin,room} of locations) this.pin(pin,room ? 0xe4a55e : 0xa17950,room ? 6.2 : 4.1);
        this.interactions = outdoorItems;
      } else {
        this.world.push(this.add.image(0,0,'room-' + destination.id).setOrigin(0).setDisplaySize(width,this.sceneHeight));
        this.interactions = [...(exitById.has(destination.id) ? [exitById.get(destination.id)] : []),...destination.interactions];
        this.drawRoomPins();
      }
      this.ui.location(separateArea ? destination.name : '環島散步',outdoors ? 'outdoor' : separateArea ? 'room' : 'island');
      this.fit = this.fitZoom();
      const portrait = this.scale.height > this.scale.width;
      const framing = separateArea ? (portrait ? (outdoors ? 1.85 : 2.2) : 1.18) : (portrait ? 1.58 : 1);
      camera.setZoom(this.fit * framing);
      camera.centerOn(...(separateArea || portrait ? this.followCenter(...safe) : [width/2,height/2]));
      this.inputState.setFollow(separateArea || portrait);
      this.applyCharacter();
      this.renderPlayer(0,false);
      this.save();
      if (state.sound && this.soundUnlocked) void restoreSound(this);
    }

    pin([x,floorY],color,radius) {
      const y = floorY * this.floorScale;
      this.marker.fillStyle(0x503d30,0.42).fillCircle(x,y+1,radius+1);
      this.marker.fillStyle(0xffefd0,0.96).fillCircle(x,y,radius);
      this.marker.fillStyle(color).fillCircle(x,y,radius*.48);
    }

    drawRoomPins() {
      if (this.current === map) return;
      this.marker.clear();
      for (const item of this.interactions) {
        if (item !== this.seat?.item) {
          const color = item.kind === 'exit' ? 0x648960 : (item.kind === 'portal' || item.kind === 'elevator') ? 0xc9933b : 0xaf754c;
          this.pin(item.point,color,6);
        }
      }
    }

    save() {
      Object.assign(state,{room:this.current.id,x:this.position.x,y:this.position.y});
      return writeSave(state);
    }

    discover(place) {
      if (state.discovered.includes(place.id)) return;
      state.discovered.push(place.id);
      this.ui.notify('手札已記下 · ' + place.name);
      this.save();
    }

    selectPlace(place) {
      this.selection.clear().lineStyle(2,0xfff2ca).strokeCircle(...place.pin,9);
      this.discover(place);
      const room = roomById.get(place.room);
      this.ui.show(place.area,place.name,place.purpose,room && '進入',room && (() => this.enter(room)));
    }

    enter(room) {
      if (this.current !== map) return;
      if (distance(this.position.x,this.position.y,room.outdoor) > 42) {
        this.ui.notify('先走到入口附近，再按 E 或「互動」。');
        this.selection.clear().lineStyle(2,0xffe1a2).strokeCircle(...room.outdoor,10);
        return;
      }
      this.discover(locations.find(p => p.room === room.id));
      state.outdoor = room.outdoor;
      this.openWorld(room,room.spawn);
    }

    use(item) {
      if (this.seat) return this.leaveSeat();
      if (distance(this.position.x,this.position.y,item.point) > 67) {
        this.ui.notify('走近一點就能互動。');
        return;
      }
      if (item.kind === 'exit') {
        this.openWorld(map,state.outdoor ?? this.current.outdoor);
      } else if (item.kind === 'portal') {
        const target = roomById.get(item.target);
        if (target) {
          this.cameras.main.fadeIn(200,24,34,30);
          this.openWorld(target,item.spawn ?? target.spawn);
        }
      } else if (item.kind === 'elevator') {
        this.ui.openElevator(item.name,item.floors ?? [],this.current.id,floor => {
          const target = roomById.get(floor.target);
          if (target) {
            this.cameras.main.fadeIn(220,24,34,30);
            this.openWorld(target,floor.spawn ?? target.spawn);
          }
        });
      } else if (item.kind === 'journal') {
        this.ui.openNotebook();
      } else if (item.kind === 'rest') {
        this.approachSeat(item);
      } else if (item.kind === 'sleep') {
        state.minutes = 390;
        this.cameras.main.flash(700,246,221,182,false);
        this.ui.close();
        this.save();
        this.ui.notify('睡了一晚，島上迎來清晨。');
      } else {
        this.ui.show(this.current.area ?? '島嶼生活',item.name,item.text);
      }
    }

    approachSeat(item) {
      const {x,y} = this.position;
      const [targetX,targetY] = item.point;
      const steps = Math.max(1,Math.ceil(distance(x,y,item.point)));
      for (let i=1; i<=steps; i++) {
        const t = i/steps;
        if (!walkable(this.current,Phaser.Math.Linear(x,targetX,t),Phaser.Math.Linear(y,targetY,t))) {
          this.ui.notify('請從座位前方靠近。');
          return;
        }
      }
      this.velocity.x = this.velocity.y = 0;
      this.seat = {item,phase:'approach',progress:0};
      this.drawRoomPins();
      this.ui.close();
    }

    leaveSeat() {
      if (!this.seat.progress) {
        this.seat = null;
        this.drawRoomPins();
      } else this.seat.phase = 'rise';
      this.ui.close();
    }

    updateSeat(dt) {
      const seat = this.seat;
      if (seat.phase === 'approach') {
        const [x,y] = seat.item.point;
        const dx = x-this.position.x;
        const dy = y-this.position.y;
        const remaining = Math.hypot(dx,dy*this.floorScale);
        const travel = Math.min(remaining,82*dt);
        if (remaining > travel) {
          this.position.x += dx*travel/remaining;
          this.position.y += dy*travel/remaining;
        } else {
          this.position = {x,y};
          seat.phase = 'turn';
          seat.turnTime = .14;
        }
        return travel;
      }
      if (seat.phase === 'turn') {
        seat.turnTime -= dt;
        if (seat.turnTime > 0) {
          if (seat.turnTime < .08 && this.facing === 'up') this.facing = seat.item.seatFacing ?? 'right';
          return 0;
        }
        seat.phase = 'lower';
        this.facing = this.seatIllustration(seat.item) ? 'down' : seat.item.seatFacing ?? 'down';
        const {item} = seat;
        this.ui.show(this.current.area ?? '島嶼生活',item.name,item.text,'站起來',() => this.leaveSeat());
        this.save();
        return 0;
      }
      const rising = seat.phase === 'rise';
      seat.progress = Phaser.Math.Clamp(seat.progress + (rising ? -dt/.52 : dt/.64),0,1);
      if (rising && seat.progress === 0) {
        this.seat = null;
        this.drawRoomPins();
      }
      return 0;
    }

    seatIllustration(item) {
      const image = this.profile.seatIllustrations?.[item.seatView];
      return image && this.textures.exists(image) ? this.textures.get(image).getSourceImage() : null;
    }

    inspect(x,y) {
      if (this.ui.paused) return;
      const hit = ([px,py],radius) => distance(x,y,[px,py*this.floorScale]) < radius;
      const item = this.interactions.find(p => hit(p.point,11) || (p.seat && hit(p.seat,16)));
      if (item) {
        const leaving = this.seat?.progress ? '站起來' : '取消';
        this.ui.show(this.current.area ?? '島嶼生活',item.name,item.text ?? '從這裡回到剛才的入口。',
          this.seat ? leaving : item.label,() => this.use(item));
        return;
      }
      const resident = this.walkers.find(({sprite,profile}) => {
        if (!sprite.visible) return false;
        const visibleHeight = sprite.displayHeight * (profile.bodyHeight ?? profile.frameHeight) / profile.frameHeight;
        return Math.abs(x-sprite.x) <= sprite.displayWidth*.33 && y >= sprite.y-visibleHeight && y <= sprite.y+3;
      });
      if (resident) return this.talk(resident);
      if (this.current === map) {
        const nearby = locations.find(p => distance(x,y,p.pin) < 12);
        const place = nearby ?? locations.find(({hit:[l,t,r,b]}) => x >= l && x <= r && y >= t && y <= b);
        if (place) return this.selectPlace(place);
      }
      this.ui.close();
    }

    talk(resident) {
      const {data,sprite} = resident;
      const speak = () => {
        if (distance(this.position.x,this.position.y,[sprite.x,sprite.y]) > 48) {
          this.ui.notify('走近一點，就能和 ' + data.name + ' 說話。');
          return;
        }
        const line = data.dialogue[Math.floor(state.minutes/360) % data.dialogue.length];
        this.ui.show('島上小熊',data.name,line);
      };
      if (distance(this.position.x,this.position.y,[sprite.x,sprite.y]) > 48) {
        this.ui.show('島上小熊',data.name,data.personality,'打招呼',speak);
      } else speak();
    }

    nearbyEntrance(x,y) {
      if (this.current !== map) return null;
      let entrance = null;
      let closest = 35;
      for (const item of outdoorItems) {
        if (item.kind === 'rest') closest = Math.min(closest,distance(x,y,item.point));
      }
      for (const room of rooms) {
        if (!room.outdoor) continue;
        const range = distance(x,y,room.outdoor);
        if (range >= closest) continue;
        closest = range;
        entrance = room;
      }
      return entrance;
    }

    nearbyInteraction(x,y) {
      const d = point => distance(x,y,point);
      const item = this.interactions.reduce((best,next) => d(next.point) < (best ? d(best.point) : 30) ? next : best,null);
      let resident = null;
      let closest = item ? Math.min(29,d(item.point)) : 29;
      for (const walker of this.walkers) {
        const {sprite} = walker;
        if (!sprite.visible) continue;
        const range = d([sprite.x,sprite.y]);
        if (range >= closest) continue;
        closest = range;
        resident = walker;
      }
      return {item,resident};
    }

    interact() {
      if (this.ui.paused) return;
      if (this.seat) return this.leaveSeat();
      const {x,y} = this.position;
      const room = this.nearbyEntrance(x,y);
      if (room) return this.enter(room);
      const {item,resident} = this.nearbyInteraction(x,y);
      if (resident) return this.talk(resident);
      if (item) return this.use(item);
      if (!this.ui.perform()) this.ui.notify('走近門口、家具或小熊即可互動。');
    }

    animateResidents(time) {
      this.walkers.forEach(({sprite,shadow,data,profile},i) => {
        const segmentSeconds = 6;
        const cycle = ((time/1000+i*7)%(segmentSeconds*data.activity.length))/segmentSeconds;
        const stop = Math.floor(cycle);
        const point = data.activity[stop];
        const next = data.activity[(stop+1)%data.activity.length];
        const dx = next[0]-point[0];
        const dy = next[1]-point[1];
        const distance = Math.hypot(dx,dy);
        const seconds = Math.max(.1,distance/42);
        const travel = Phaser.Math.Clamp(((cycle-stop)*segmentSeconds-2.5)/seconds,0,1);
        const x = point[0]+dx*travel;
        const y = point[1]+dy*travel;
        const facing = faceAlong(dx,dy,'down');
        const frame = gaitFrame(profile,facing,travel>0 && travel<1,travel*distance,time,.83);
        shadow?.setPosition(x,y).setDepth(y-.1);
        sprite.setPosition(x,y).setDepth(y).setFrame(frame);
      });
    }

    renderPlayer(time,moving) {
      const {x,y} = this.position;
      const strideScale = Math.sqrt(this.standingScale[1]*this.profile.frameHeight / this.profile.displayHeight);
      const frame = gaitFrame(this.profile,this.facing,moving,this.walkDistance,time,strideScale);
      const footY = y*this.floorScale;
      this.shadow.setPosition(x,footY).setDepth(y-.1).setAlpha(1);
      const progress = this.seat?.progress ?? 0;
      this.player.setPosition(x,footY).setDepth(y).setFrame(frame).setAlpha(progress ? 0 : 1);
      this.seatedPlayer.setVisible(progress > 0);
      this.seatShadow.setVisible(false);
      if (!progress) return;

      const {seat:cushion,seatView,seatAngle = 0} = this.seat.item;
      const illustration = this.seatIllustration(this.seat.item);
      const seatFacing = illustration ? 'down' : this.seat.item.seatFacing ?? 'down';
      const mirror = seatView === 'frontLeft' && this.seat.item.seatFacing === 'right';
      const {flex,travel,support} = seatMotion(progress);
      const seatedFrame = this.player.texture.get(this.profile.idle[seatFacing]);
      const joints = seatJoints(this.profile,seatFacing);
      const bend = Math.round(flex*10)/10;
      const mix = illustration ? Math.round(Phaser.Math.SmoothStep(progress,.88,1)*6)/6 : 0;
      const seatScale = illustration ? this.profile.seatScale?.[seatView] ?? 1 : 1;
      const keepOriginalAbove = this.profile.seatOriginalAbove ?? 0;
      const bodyScale = keepOriginalAbove ? seatScale : 1;
      const spriteScale = keepOriginalAbove ? 1 : Phaser.Math.Linear(1,seatScale,mix);
      const drawn = seatFacing+':'+seatView+':'+mirror+':'+bend+':'+mix+':'+bodyScale;
      if (drawn !== this.seatDrawn?.key) {
        const ctx = this.seatCanvas.context;
        const sole = paintSeatPose(ctx,seatedFrame,joints,bend);
        if (mix) blendSeatIllustration(ctx,illustration,mix,mirror,keepOriginalAbove,bodyScale,joints.hip);
        this.seatCanvas.refresh();
        this.seatDrawn = {key:drawn,sole};
      }
      const [seatX,seatY] = cushion ?? [x,y];
      const seatTop = seatY*this.floorScale;
      const plantHip = footY-(this.seatDrawn.sole-joints.hip)*this.standingScale[1];
      const poseX = Phaser.Math.Linear(x,seatX,travel);
      const poseY = Phaser.Math.Linear(plantHip,cushion ? seatTop : plantHip,travel);
      if (cushion) {
        this.shadow.setAlpha(1-travel);
        this.seatShadow.setVisible(support > 0).setPosition(seatX,seatTop)
          .setAngle(seatAngle).setDepth(y-.05).setAlpha(support);
      }
      this.seatedPlayer.setOrigin(this.profile.origin[0],joints.hip/this.profile.frameHeight)
        .setPosition(poseX,poseY).setDepth(y+.01)
        .setScale(this.standingScale[0]*spriteScale,this.standingScale[1]*spriteScale);
    }

    update(time,delta) {
      if (!this.ui) return;
      const dt = Math.min(delta,50)/1000;
      const paused = this.ui.paused;
      const [dx,dy] = paused ? [0,0] : this.inputState.direction();
      if (paused) {
        this.velocity.x = 0;
        this.velocity.y = 0;
      }
      if ((dx || dy) && this.seat && this.seat.phase !== 'rise') this.leaveSeat();
      const {x:oldX,y:oldY} = this.position;
      let distanceMoved = 0;
      if (this.seat) {
        if (!paused) distanceMoved = this.updateSeat(dt);
      } else if (dx || dy || this.velocity.x || this.velocity.y) {
        const onRoad = this.current.roads.some(points => points.some(([x,y],i) => {
          if (!i) return false;
          const [a,b] = points[i-1];
          const vx = x-a,vy = y-b;
          const t = Phaser.Math.Clamp(((oldX-a)*vx+(oldY-b)*vy)/(vx*vx+vy*vy),0,1);
          return Math.hypot(oldX-a-vx*t,oldY-b-vy*t) < 13;
        }));
        const speed = onRoad ? 108 : isIndoors(this.current) ? 88 : 96;
        distanceMoved = moveOnFoot(this.current,this.position,this.velocity,[dx,dy],dt,speed,this.floorScale);
      }
      const {x,y} = this.position;
      const moved = distanceMoved > .001;
      if (!this.seat || this.seat.phase === 'approach') {
        this.facing = moved ? faceAlong(x-oldX,(y-oldY)*this.floorScale,this.facing) : faceAlong(dx,dy,this.facing);
      }
      this.walkDistance = moved ? this.walkDistance+distanceMoved : 0;
      this.renderPlayer(time,moved);
      if (this.current === map) {
        this.canopySprites.forEach((sprite,i) => { sprite.rotation = Math.sin(time/810+i*1.27)*(state.weather === 'rain' ? .049 : .023); });
        this.animateResidents(time);
        if (moved) {
          const found = locations.find(p => !state.discovered.includes(p.id) && distance(x,y,roomById.get(p.room)?.outdoor ?? p.pin) < 24);
          if (found) this.discover(found);
        }
      }
      const door = this.nearbyEntrance(x,y);
      const {item,resident} = door ? {} : this.nearbyInteraction(x,y);
      const action = resident ? '和' + resident.data.name + '聊天' : item?.label ?? '互動';
      this.ui.prompt(this.seat ? (this.seat.progress ? '起身' : '取消') : door ? '進入 ' + door.name : action);
      this.animateEnvironment(time,dt,this.sceneEffects);
      const camera = this.cameras.main;
      if (this.inputState.follow) {
        const lerp = 1-Math.exp(-dt*8);
        const [focusX,focusY] = this.followCenter(x,y,isIndoors(this.current) ? 26 : 0);
        const centerX = camera.scrollX+camera.width/2;
        const centerY = camera.scrollY+camera.height/2;
        camera.centerOn(Math.abs(centerX-focusX)<.7 ? focusX : Phaser.Math.Linear(centerX,focusX,lerp),
          Math.abs(centerY-focusY)<.7 ? focusY : Phaser.Math.Linear(centerY,focusY,lerp));
      }
      const width = this.current.size[0];
      camera.scrollX = Phaser.Math.Clamp(camera.scrollX,-140-camera.width/2,width+140-camera.width/2);
      camera.scrollY = Phaser.Math.Clamp(camera.scrollY,-100-camera.height/2,this.sceneHeight+100-camera.height/2);
      this.autosave += dt;
      if (this.autosave > 5) { this.save(); this.autosave = 0; }
    }
  }
  const game = new Phaser.Game({
    type:Phaser.CANVAS,parent:'island',transparent:true,
    scale:{mode:Phaser.Scale.RESIZE,width:window.innerWidth,height:window.innerHeight},
    render:{antialias:true},scene:Island
  });
  game.events.once('ready',() => game.canvas.setAttribute('aria-label','水彩島嶼，可拖曳、縮放並點選地標'));
  if (new URLSearchParams(location.search).has('verify')) window.islandGame = game;
}

start().catch(error => {
  loading.textContent = '無法開啟小熊島 · ' + error.message;
  console.error(error);
});
