import { saveToken } from "./auth";
interface AuthResponse {
  access_token: string;
}
interface RegisterResponse {
  message: string;
  user: {
    id: number;
    email: string;
  };
}

const API_URL = "http://localhost:3001";

export async function login(email: string, password: string) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  if (!response.ok) {
    throw new Error("Invalid email or password");
  }

  const data: AuthResponse = await response.json();

  saveToken(data.access_token);

  return data;
}

export async function register(email: string, password: string) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

if (!response.ok) {
  const errorData = await response.json();

  throw new Error(
    `Registration failed (${response.status}): ${JSON.stringify(errorData)}`
  );
}
const data: RegisterResponse = await response.json();

return data;
}