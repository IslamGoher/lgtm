import { mount } from "svelte";
import "./app.css";
import App from "./App.svelte";
import QuickCapture from "./screens/QuickCapture.svelte";

// The same page serves two windows: the main window, and the quick capture window (?capture).
const isCapture = new URLSearchParams(location.search).has("capture");
mount(isCapture ? QuickCapture : App, { target: document.getElementById("app")! });
