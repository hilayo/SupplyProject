namespace DAL;

public sealed record OrderRecord(
    long Id,
    long SupplierId,
    string SupplierName,
    decimal Amount,
    string Status,
    string OrderDate,
    string DueDate,
    string? DeliveredDate);
