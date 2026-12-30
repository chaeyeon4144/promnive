import { Routes, Route } from "react-router";
import Home from "./pages/Home";
import PromptDetail from "./pages/PromptDetail";
import Library from "./pages/Library";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/prompts/:id" element={<PromptDetail />} />
      <Route path="/library" element={<Library />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
