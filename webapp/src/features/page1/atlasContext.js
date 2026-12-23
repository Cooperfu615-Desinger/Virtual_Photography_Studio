import {createContext} from 'react';
export const AtlasContext=createContext(null);

// Where the user left each section of the editor: item, filter and scroll.
// View state only, kept until the page is reloaded.
const places=new Map();
export const recallPlace=key=>places.get(key)||{};
export const rememberPlace=(key,patch)=>{places.set(key,{...places.get(key),...patch});};
