import { useParams } from "react-router";
import { PROMPTS } from "../data/prompts";
import NotFound from "./NotFound";

const PromptDetail = () => {
  const params = useParams();

  const prompt = PROMPTS.find((prompt) => Number(params.id) === prompt.id);

  if (!prompt) {
    return <NotFound />;
  }

  return <main>상세: {prompt.title}</main>;
};
export default PromptDetail;
