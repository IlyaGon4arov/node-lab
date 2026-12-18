\set ON_ERROR_STOP on
\timing on

BEGIN;

SELECT setseed(0.5);

TRUNCATE votes, sessions, petitions, users CASCADE;

INSERT INTO users (id, email, password_hash, first_name, last_name, middle_name, created_at, updated_at)
SELECT
  uuidv7(-generated.age),
  'user' || generated.i || '@test.com',
  '$argon2id$v=19$m=65536,t=3,p=4$1xT39a/3/4Gwr4JiXmQXrQ$MGAj1CWswcyfHSFQOVtLLj7bG5qEtIgyTtZ+mRUW7TA', -- hashed password "123"
  'Ім''я' || generated.i,
  'Прізвище' || generated.i,
  CASE WHEN random() < 0.5 THEN 'По батькові ' || generated.i END,
  now() - generated.age,
  now() - generated.age
FROM (
  SELECT i, random() * interval '730 days' AS age
  FROM generate_series(1, 100000) AS i
) generated;

CREATE TEMP TABLE numbered_users ON COMMIT DROP AS
  SELECT row_number() OVER () AS row_num, id FROM users;
CREATE UNIQUE INDEX ON numbered_users (row_num);

INSERT INTO petitions (id, title, description, user_id, created_at, updated_at)
SELECT
  uuidv7(-generated.age),
  'Петиція #' || generated.i,
  repeat(md5(generated.i::text), 8),
  numbered_users.id,
  now() - generated.age,
  now() - generated.age
FROM (
  SELECT i,
         floor(random() * 100000)::int + 1 AS user_num,
         random() * interval '365 days'    AS age
  FROM generate_series(1, 100000) AS i
) generated
JOIN numbered_users ON numbered_users.row_num = generated.user_num;

CREATE TEMP TABLE numbered_petitions ON COMMIT DROP AS
  SELECT row_number() OVER () AS row_num, id, created_at FROM petitions;
CREATE UNIQUE INDEX ON numbered_petitions (row_num);

INSERT INTO votes (user_id, petition_id, created_at)
SELECT
  numbered_users.id,
  numbered_petitions.id,
  numbered_petitions.created_at + random() * (now() - numbered_petitions.created_at)
FROM (
  SELECT floor(random() * 100000)::int + 1           AS user_num,
         floor(power(random(), 3) * 100000)::int + 1 AS petition_num
  FROM generate_series(1, 1000000)
) generated
JOIN numbered_users     ON numbered_users.row_num     = generated.user_num
JOIN numbered_petitions ON numbered_petitions.row_num = generated.petition_num
ON CONFLICT DO NOTHING;

COMMIT;

ANALYZE users, petitions, votes;

SELECT 'users' AS "table", count(*) FROM users
UNION ALL SELECT 'petitions', count(*) FROM petitions
UNION ALL SELECT 'votes',     count(*) FROM votes;