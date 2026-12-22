export interface User {
  id: string;
  correo: string;
  nombre: string;
  pais: string;
  estatus: boolean;
  creado_en: string;
  actualizado_en: string;
  eliminado_en: string | null;
}
export interface UserInput { correo: string; nombre: string; pais: string; estatus: boolean }
export type UserPatch = Partial<UserInput>;

export class ValidationError extends Error {}
export class NotFoundError extends Error {}
export class ConflictError extends Error {}
export class UnauthorizedError extends Error {}
