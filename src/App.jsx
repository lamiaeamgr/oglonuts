import { BrowserRouter } from "react-router-dom";
import Mirror from "./Mirror.jsx";

const basename = (import.meta.env.BASE_URL || "/").replace(/\/$/, "") || undefined;

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <Mirror />
    </BrowserRouter>
  );
}
