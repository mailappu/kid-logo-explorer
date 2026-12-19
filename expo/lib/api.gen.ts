// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface ListLogosInput {
  category?: string;
}
export interface ListLogosOutput {
  logos: {
    id: string;
    name: string;
    imageUrl: string;
    updatedAt: string;
  }[];
}
export function listLogos(input: ListLogosInput = {}): Promise<ListLogosOutput> {
  return api.get<ListLogosOutput>(`/api/public/logos` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}
