const http = require("http");
const fs = require("fs");
const path = require("path");

const port = 3000;
const DATA_FILE = path.join(__dirname, "data.json");


const server = http.createServer((req, res) => {
  // ===== GET /kgl/procurement =====
  if (req.method === "GET" && req.url === "/kgl/procurement") {
    fs.readFile(DATA_FILE, "utf8", (err, data) => {
      if (err) {
        // File does not exist yet → return empty array
        if (err.code === "ENOENT") {
          res.writeHead(200, { "Content-Type": "application/json" });
          return res.end(JSON.stringify([]));
        }

        // Other file system error
        res.writeHead(500, { "Content-Type": "text/plain" });
        return res.end("Failed to read data file");
      }

      try {
        const records = JSON.parse(data);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(records));
      } catch (error) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end("Corrupted data file");
      }
    });
  }

  // ===== POST /kgl/procurement =====
  else if (req.method === "POST" && req.url === "/kgl/procurement") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      let newRecord;

      // Handle invalid JSON from client
      try {
        newRecord = JSON.parse(body);
      } catch (error) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        return res.end("Invalid JSON payload");
      }

      // Read existing data
      fs.readFile(DATA_FILE, "utf8", (err, data) => {
        let records = [];

        if (!err) {
          try {
            records = JSON.parse(data);
          } catch {
            res.writeHead(500, { "Content-Type": "text/plain" });
            return res.end("Corrupted data file");
          }
        }

        // Append new record
        records.push(newRecord);

        // Write back to file
        fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), (err) => {
          if (err) {
            res.writeHead(500, { "Content-Type": "text/plain" });
            return res.end("Failed to save data");
          }

          res.writeHead(201, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "Procurement record added" }));
        });
      });
    });
  }

  // ===== Fallback =====
  else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Route not found");
  }
});

server.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
