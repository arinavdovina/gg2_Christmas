'use strict';
// A blank custom entry uses the labelled local illustration. Replace a path or array below.
// Keep the order from data/questions.js. Use separate files for movable objects.
const files=(name,n,ext='png')=>Array.from({length:n},(_,i)=>'assets/'+name+i+'.'+ext)
const ASSETS={
 town:'assets/town.webp',Rocco:'assets/rocco.webp',Carla:'assets/carla.webp','Big Al':'assets/al.webp',
 custom:{room:'',pan:'',tree:'',kitchen:'',tech:[],elves:[],food:[],ornaments:[]},
 room:'assets/room.webp',pan:'assets/pan.webp',tree:'assets/tree.png',kitchen:'assets/kitchen.webp',
 tech:QuestData.tech.map(t=>'assets/'+t.id+'.svg'),elves:files('elf',12),food:files('food',12),
 ornaments:files('orn',12),cookies:files('cookie',3,'svg'),audio:files('message',6,'wav')
}
