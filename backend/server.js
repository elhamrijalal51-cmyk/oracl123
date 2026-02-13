const express = require("express");
const cors = require("cors");
const oracledb = require("oracledb");

// Oracle Client (mode Thick) - commenter si vous utilisez le mode Thin
try {
  oracledb.initOracleClient({ libDir: "C:\\oracle1\\instantclient_11_2" });
} catch (err) {
  if (err.message?.includes("already been initialized")) {
    // OK
  } else {
    console.warn("Oracle Thick mode non chargé, utilisation du mode Thin");
  }
}

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const dbConfig = {
  user: "scott",
  password: "tiger",
  connectString: "192.168.0.179:1777/ORCL"
};

// GET - Liste des départements
app.get("/api/dept", async (req, res) => {
  let conn;
  try {
    conn = await oracledb.getConnection(dbConfig);
    const result = await conn.execute(
      "SELECT DEPTNO, DNAME, LOC FROM DEPT ORDER BY DEPTNO",
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) await conn.close();
  }
});

// POST - Ajouter un département
app.post("/api/dept", async (req, res) => {
  const { deptno, dname, loc } = req.body;
  if (!deptno || !dname || !loc) {
    return res.status(400).json({ error: "DEPTNO, DNAME et LOC sont requis" });
  }
  let conn;
  try {
    conn = await oracledb.getConnection(dbConfig);
    await conn.execute(
      "INSERT INTO DEPT (DEPTNO, DNAME, LOC) VALUES (:deptno, :dname, :loc)",
      { deptno: Number(deptno), dname, loc }
    );
    await conn.commit();
    res.json({ success: true, message: "Département ajouté" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) await conn.close();
  }
});

// PUT - Modifier un département
app.put("/api/dept/:deptno", async (req, res) => {
  const deptno = Number(req.params.deptno);
  const { dname, loc } = req.body;
  if (!dname || !loc) {
    return res.status(400).json({ error: "DNAME et LOC sont requis" });
  }
  let conn;
  try {
    conn = await oracledb.getConnection(dbConfig);
    const result = await conn.execute(
      "UPDATE DEPT SET DNAME = :dname, LOC = :loc WHERE DEPTNO = :deptno",
      { deptno, dname, loc }
    );
    await conn.commit();
    if (result.rowsAffected === 0) {
      return res.status(404).json({ error: "Département non trouvé" });
    }
    res.json({ success: true, message: "Département modifié" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) await conn.close();
  }
});

// DELETE - Supprimer un département
app.delete("/api/dept/:deptno", async (req, res) => {
  const deptno = Number(req.params.deptno);
  let conn;
  try {
    conn = await oracledb.getConnection(dbConfig);
    const result = await conn.execute(
      "DELETE FROM DEPT WHERE DEPTNO = :deptno",
      [deptno]
    );
    await conn.commit();
    if (result.rowsAffected === 0) {
      return res.status(404).json({ error: "Département non trouvé" });
    }
    res.json({ success: true, message: "Département supprimé" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    if (conn) await conn.close();
  }
});

app.listen(PORT, () => {
  console.log(`✅ Serveur API Oracle sur http://localhost:${PORT}`);
});
