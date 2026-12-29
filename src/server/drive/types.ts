/** `created` is when it came into the drive, `ms` the length of a film, when the drive knows it. Without a `size` the drive makes the file the moment somebody asks for it. */
export type DriveFile = { id: string; name: string; mime: string; size: number | null; modified: string; created?: string; folder: boolean; thumb: boolean; ms?: number };
/** Where something lies below a connected folder: `path` holds the names of the folders in between, `via` their ids. */
type Place = { path: string[]; via: string[] };
export type Leaf = DriveFile & Place;
export type Dir = { id: string; name: string } & Place;
/** Everything below a connected folder, however deep, empty folders too. */
export type Tree = { files: Leaf[]; folders: Dir[]; more: boolean };
export type Opened = { body: ReadableStream; mime: string; size: number | null; status: 200 | 206; contentRange?: string };

/** More files than this in one connected folder are left out, and the page says so. */
export const TREE_MAX = 10_000;

/** A read-only view on client files. Callers must authorize the mapped root folder first (see access.ts). */
export interface DriveAdapter {
  list(folderId: string): Promise<DriveFile[]>;
  tree(folderId: string): Promise<Tree>;
  get(id: string): Promise<DriveFile | null>;
  /** True only if `id` is `rootId` or sits somewhere below it. */
  isInside(id: string, rootId: string): Promise<boolean>;
  open(id: string, range?: string | null): Promise<Opened | null>;
  /** The same for a file from `tree`, without asking about it a second time. Null means it can't be had, an error that it can't be had right now. */
  read(file: Pick<DriveFile, "id" | "size">, range?: string | null): Promise<Opened | null>;
  /** A picture of the file in its own proportions, `size` pixels on the longer side. */
  thumbnail(id: string, size: number): Promise<{ body: ReadableStream; mime: string } | null>;
}
