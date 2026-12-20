namespace DAL;

public sealed record OrderFilter(long? SupplierId, string? Status, int Page, int PageSize);
