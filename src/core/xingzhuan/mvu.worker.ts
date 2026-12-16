import { simulate, type Simulation } from './mvu';

self.onmessage = ({data}: MessageEvent<Simulation>) => {
  try {
    self.postMessage({result: simulate(data)});
  } catch (error) {
    self.postMessage({error: String(error)});
  }
};
