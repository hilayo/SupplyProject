namespace DAL;

public interface IOrderRepository
{
    Task<PagedResult<OrderRecord>> GetOrdersAsync(OrderFilter filter, CancellationToken cancellationToken = default);

    Task<OrderRecord?> GetByIdAsync(long id, CancellationToken cancellationToken = default);

    Task<DeliveryResult> MarkAsDeliveredAsync(long id, string deliveredDate, CancellationToken cancellationToken = default);
}

public sealed record PagedResult<T>(IReadOnlyList<T> Items, int TotalCount, int Page, int PageSize);

public enum DeliveryResult
{
    Delivered,
    NotFound,
    NotOpen
}
