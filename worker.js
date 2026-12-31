importScripts('sim.js', 'practice.js');
onmessage = ({ data }) => postMessage(checkTask(TASKS.find(t => t.id === data.id), data.code));
