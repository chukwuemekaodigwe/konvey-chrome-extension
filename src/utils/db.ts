import { openDB } from 'idb';
let db;
async function demo() {
 return await openDB('videos', 1, {
    upgrade(db) {
      // Create a store of objects
      const store = db.createObjectStore('videos', {
        // The 'id' property of the object will be the key.
        keyPath: 'id',
        // If it isn't explicitly set, create a value by auto incrementing.
        autoIncrement: true,
      });
      // Create an index on the 'date' property of the objects.
      store.createIndex('date', 'date');
    },
  });
}


// export async function addKey(item){
//     let db2 = await demo
//  let a =  await window.indexedDB.open('video')
 
//  a.result add('videos', {
//         date: new Date().getDate(),
//         video: item
//       });
//     return a
// }

export async function getKey(){
   const a= await db.get('videos', new Date().getDate());
    return a
}
  // Add an article:
  

