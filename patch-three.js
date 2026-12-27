// three's TTFLoader imports opentype.js from a CDN; point it at the local package so rendering works offline.
const fs=require('fs'),f=require('path').join(__dirname,'node_modules/three/examples/jsm/loaders/TTFLoader.js');
const s=fs.readFileSync(f,'utf8');
const n=s.replace(/import opentype from 'https:\/\/cdn\.jsdelivr\.net\/npm\/opentype\.js[^']*';/,"import * as opentype from '../../../../opentype.js/dist/opentype.mjs';");
if(!n.includes('opentype.mjs'))throw new Error('TTFLoader import not found: check the three version');
fs.writeFileSync(f,n);
