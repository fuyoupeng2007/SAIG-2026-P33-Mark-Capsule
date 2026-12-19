import express from 'express'
import { SpuDatabase } from './apps/api/src/core/db.ts'
const app=express()
const spuDb=new SpuDatabase(undefined,[])
app.use(express.json({limit:'128kb'}))
app.get(['/','/s/33'],(_,res)=>res.sendFile('index.html',{root:process.cwd()}))
  // #33 time_capsules (第一优先级)
  app.get("/api/db/time-capsules", (_req, res) =>
    res.json(spuDb.listCapsules()),
  );
  app.get("/api/db/time-capsules/:id", (req, res) => {
    const item = spuDb.getCapsule(req.params.id);
    if (!item) {
      res.status(404).json({ error: "时间胶囊不存在" });
      return;
    }
    res.json({ ...item, logs: spuDb.getCapsuleLogs(item.id) });
  });
  app.get("/api/db/time-capsules/:id/logs", (req, res) => {
    const item = spuDb.getCapsule(req.params.id);
    if (!item) {
      res.status(404).json({ error: "时间胶囊不存在" });
      return;
    }
    res.json(spuDb.getCapsuleLogs(item.id));
  });
  app.post("/api/db/time-capsules", (req, res) => {
    const out = spuDb.createCapsule(req.body || {});
    if (out.error) {
      res.status(422).json(out);
      return;
    }
    res.status(201).json(out.data);
  });
  app.put("/api/db/time-capsules/:id", (req, res) => {
    const out = spuDb.updateCapsule(req.params.id, req.body || {});
    if (out.notFound) {
      res.status(404).json({ error: "时间胶囊不存在" });
      return;
    }
    if (out.error) {
      res.status(422).json(out);
      return;
    }
    res.json(out.data);
  });
  app.delete("/api/db/time-capsules/:id", (req, res) => {
    if (!spuDb.deleteCapsule(req.params.id)) {
      res.status(404).json({ error: "时间胶囊不存在" });
      return;
    }
    res.sendStatus(204);
  });


app.listen(18333,'127.0.0.1')
