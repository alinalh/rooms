import { http } from "./http";

export type RoomStatus = "available" | "booked" | "maintenance";

export interface RoomDto {
  id: string;
  code: string;
  name: string;
  capacity: number;
  equipment: string[];
  status: RoomStatus;
}

export interface RoomsResponseDto {
  items: RoomDto[];
  page: number;
  pageSize: number;
  total: number;
}

export async function fetchRooms(page = 1): Promise<RoomsResponseDto> {
  const { data } = await http.get<RoomsResponseDto>("/rooms", { params: { page } });
  return data;
}

/** Загружает все аудитории, обходя страницы. Нужно для выпадающего списка в форме брони. */
export async function fetchAllRooms(): Promise<RoomDto[]> {
  const first = await fetchRooms(1);
  const items = [...first.items];
  for (let page = 2; items.length < first.total; page++) {
    const next = await fetchRooms(page);
    if (next.items.length === 0) break; // страховка от бесконечного цикла, если total разошёлся с данными
    items.push(...next.items);
  }
  return items;
}