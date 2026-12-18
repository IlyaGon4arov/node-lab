import http from "k6/http";
import type { Options } from "k6/options";

interface Petition {
  id: string;
}

interface PaginatedResponse<T> {
  data: T[];
  meta: { cursor: string | null };
}

interface SetupData {
  tokens: string[];
  petitionIds: string[];
}

const BASE_URL = "http://localhost:3000";
const USERS_COUNT = 200;

export const options: Options = {
  vus: 50,
  duration: "30s",
  summaryTrendStats: ["p(50)", "p(95)", "p(99)"],
  thresholds: {
    "http_req_duration{name:list}": ["max>=0"],
    "http_req_duration{name:get}": ["max>=0"],
    "http_req_duration{name:vote}": ["max>=0"],
    "http_req_duration{name:create}": ["max>=0"],
  },
};

http.setResponseCallback(http.expectedStatuses({ min: 200, max: 299 }, 409));

function login(email: string): string {
  const response = http.post(`${BASE_URL}/auth/login`, JSON.stringify({ email, password: "123" }), {
    headers: { "Content-Type": "application/json" },
  });

  return response.json("access.token") as string;
}

export function setup(): SetupData {
  const tokens: string[] = [];
  for (let i = 1; i <= USERS_COUNT; i++) {
    tokens.push(login(`user${i}@test.com`));
  }

  const response = http.get(`${BASE_URL}/petitions?limit=50`, {
    headers: { Authorization: `Bearer ${tokens[0]}` },
  });
  const petitions = response.json() as unknown as PaginatedResponse<Petition>;
  const petitionIds = petitions.data.map((petition) => petition.id);

  return { tokens, petitionIds };
}

export default function ({ tokens, petitionIds }: SetupData) {
  const token = tokens[Math.floor(Math.random() * tokens.length)];
  const petitionId = petitionIds[Math.floor(Math.random() * petitionIds.length)];
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const random = Math.random();

  if (random < 0.7) {
    const url =
      Math.random() < 0.5
        ? `${BASE_URL}/petitions?limit=20`
        : `${BASE_URL}/petitions?limit=20&cursor=${petitionId}`;
    http.get(url, { headers, tags: { name: "list" } });
  } else if (random < 0.9) {
    http.get(`${BASE_URL}/petitions/${petitionId}`, { headers, tags: { name: "get" } });
  } else if (random < 0.98) {
    http.post(`${BASE_URL}/petitions/${petitionId}/votes`, null, {
      headers,
      tags: { name: "vote" },
    });
  } else {
    const body = JSON.stringify({
      title: `Петиція ${Date.now()}`,
      description: "Створено під час навантажувального тесту",
    });
    http.post(`${BASE_URL}/petitions`, body, { headers, tags: { name: "create" } });
  }
}
