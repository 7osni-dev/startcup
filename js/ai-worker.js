import {WebWorkerMLCEngineHandler} from '../vendor/webllm.js';
const h=new WebWorkerMLCEngineHandler();self.onmessage=m=>h.onmessage(m);
