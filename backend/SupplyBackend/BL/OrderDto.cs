using System.ComponentModel.DataAnnotations;

namespace BL;

public sealed record OrderDto(
    long Id,
    long SupplierId,
    string SupplierName,
    decimal Amount,
    string Status,
    string OrderDate,
    string DueDate,
    string? DeliveredDate);

public sealed record PagedOrderDto(
    IReadOnlyList<OrderDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);

public sealed record DeliverOrderRequest(
    [property: Required(ErrorMessage = "DeliveredDate is required.")]
    DateTimeOffset? DeliveredDate);
