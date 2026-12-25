-- Kullanıcıların "bu düzeltme yanlış" bildirimleri. Kimin gönderdiği tutulmaz.
CREATE TABLE reports (
  id INTEGER PRIMARY KEY,
  day TEXT NOT NULL,
  engine TEXT NOT NULL,
  level TEXT NOT NULL,
  topic TEXT NOT NULL,
  type TEXT NOT NULL,
  original TEXT NOT NULL,
  correction TEXT NOT NULL,
  explanation TEXT NOT NULL
);
CREATE INDEX reports_day ON reports (day);
