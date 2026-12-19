import { useEffect, useState } from "react";
import type { Page33 as LetterPage } from "./Capsule";

// 仅在打开 33 号时加载整套插画，其他项目无需下载。
export function Page33() {
  const [View, setView] = useState<typeof LetterPage | null>(null);
  const [failed, fail] = useState(false);
  useEffect(() => {
    import("./Capsule")
      .then((m) => setView(() => m.Page33))
      .catch(() => fail(true));
  }, []);
  if (failed) return <p role="alert">写信页未能加载，请刷新再试。</p>;
  return View ? <View /> : <p role="status">正在打开信纸…</p>;
}
