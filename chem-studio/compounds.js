import './cpd-inorg.js';
import './cpd-ions.js';
import './cpd-org.js';
import './cpd-cryst.js';

import { MOLS } from './data.js';
{const seen=new Set();for(let i=0;i<MOLS.length;i++){const k=MOLS[i].f;if(seen.has(k)){MOLS.splice(i,1);i--;}else seen.add(k);}}
