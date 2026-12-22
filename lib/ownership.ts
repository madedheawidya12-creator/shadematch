// Fungsi murni untuk pengecekan kepemilikan data berdasarkan ID pemilik.
export function isOwner(
  resourceOwnerId: string | null | undefined,
  sessionUserId: string | null | undefined,
): boolean {
  return (
    typeof resourceOwnerId === "string" &&
    typeof sessionUserId === "string" &&
    resourceOwnerId.length > 0 &&
    resourceOwnerId === sessionUserId
  );
}
