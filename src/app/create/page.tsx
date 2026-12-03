import type { Metadata } from "next";
import { CreateBuilder } from "@/components/CreateBuilder";
import { getAvailableStickers } from "@/lib/stickers";

export const metadata: Metadata = {
  title: "Конструктор — Svidanka",
  description:
    "Настрой вопрос, стартовый экран, время и реакцию кнопки отказа — получи ссылку за полминуты.",
};

export default function CreatePage() {
  const stickers = getAvailableStickers();
  return <CreateBuilder stickers={stickers} />;
}
