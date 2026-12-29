import { http } from './http'

export interface AuthUser {
  id: string
  name: string
  email: string
  avatarUrl?: string
}

export interface AuthResponse {
  token: string
  user: AuthUser
}

export interface LoginInput {
  email: string
  password: string
}

export interface ProfileInput {
  name?: string
  email?: string
  avatarUrl?: string
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>('/auth/login', input)
  return data
}

export async function fetchMe(): Promise<AuthUser> {
  const { data } = await http.get<AuthUser>('/auth/me')
  return data
}

export async function updateMe(input: ProfileInput): Promise<AuthUser> {
  const { data } = await http.patch<AuthUser>('/auth/me', input)
  return data
}
