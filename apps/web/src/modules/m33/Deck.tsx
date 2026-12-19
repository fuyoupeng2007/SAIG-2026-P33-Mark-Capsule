import { useEffect, useRef } from "react";
import type { Postcard } from "./engine";
import { dateLabel } from "./engine";
import { mountBook } from "./book";
import { pictures } from "./gallery";
import "./book.css";

export function Deck({
  cards,
  date,
  index = 0,
  onPage,
  download = false,
  sample = false,
  full = false,
  close,
  autoPlay = false,
  mark = "0",
  review = false,
  writing = false,
}: {
  cards: Postcard[];
  date: string;
  index?: number;
  onPage?: (i: number) => void;
  download?: boolean;
  sample?: boolean;
  full?: boolean;
  autoPlay?: boolean;
  mark?: string;
  review?: boolean;
  close?: () => void;
  writing?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const book = useRef<ReturnType<typeof mountBook> | null>(null);
  const previousMark = useRef(mark);
  useEffect(() => {
    const instance = mountBook(
      host.current!,
      pictures,
      cards,
      [dateLabel(date), dateLabel(date, 10)],
      {
        mark,
        review,
        autoPlay: autoPlay && previousMark.current === mark,
        start: index,
        writing,
        onPage,
        download,
        sample,
        full,
        onExit: close,
      },
    );
    previousMark.current = mark;
    book.current = instance;
    return () => {
      instance.destroy();
      book.current = null;
    };
  }, [date, full, download, sample, writing, mark, autoPlay, review]);
  useEffect(() => {
    // 全屏播放器独立计时，外层对话计时刷新时保留正在看的那张。
    const instance = book.current;
    if (instance) instance.change(cards, full ? instance.index() : index);
  }, [cards, index, full]);
  return (
    <div className={writing ? "writingDeck" : "finishedDeck"} ref={host} />
  );
}
