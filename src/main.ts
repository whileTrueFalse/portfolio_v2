import 'lenis/dist/lenis.css';
import '@fontsource-variable/jetbrains-mono';
import './app.css';
import App from './App.svelte';

document.documentElement.classList.add('js');

const app = new App({
  target: document.getElementById('app') as HTMLElement,
});

export default app;
