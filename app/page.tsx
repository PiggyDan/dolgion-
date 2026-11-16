import Home from "@/components/home/Home";
import "./home.css";

// Everything on the page is real HTML rendered at build time; the 3D world is an
// enhancement that loads afterwards and is skipped where WebGL isn't available.
export default function Page() {
  return <Home />;
}
