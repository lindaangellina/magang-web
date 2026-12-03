// src/lib/react-query.d.ts
// Memberi tahu TypeScript bahwa error dari query selalu ApiError (bukan Error biasa).
// Ini JANJI kepada compiler: client.ts memang selalu melempar ApiError.
import type { ApiError } from "../api/errors";

declare module "@tanstack/react-query" {
  interface Register {
    defaultError: ApiError;
  }
}
