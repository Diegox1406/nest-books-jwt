export class CreateBookDto {
  title: string;
  author: string;
  description?: string;
  publishedAt?: string; // ISO date string optional
  userId?: number; // opcional: el controlador añade el userId desde el token
}
