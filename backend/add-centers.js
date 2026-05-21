import mongoose from './config/db.js';
import Center from './models/Center.js';

const add = async () => {
  await Center.updateOne({name: 'Amravati'}, {$set: {name: 'Amravati'}}, {upsert: true});
  await Center.updateOne({name: 'Hyderabad'}, {$set: {name: 'Hyderabad'}}, {upsert: true});
  console.log('Centers added');
  process.exit(0);
};

add();
