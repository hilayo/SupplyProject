using DAL;

namespace BL;

public sealed class OrderService : IOrderService
{
    private static readonly HashSet<string> ValidStatuses = ["open", "delivered", "cancelled"];
    private readonly IOrderRepository _repository;

    public OrderService(IOrderRepository repository)
    {
        _repository = repository;
    }

    public async Task<PagedOrderDto> GetOrdersAsync(
        long? supplierId,
        string? status,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        if (supplierId is <= 0)
        {
            throw new InvalidOrderFilterException("supplierId must be greater than zero.");
        }

        var normalizedStatus = string.IsNullOrWhiteSpace(status) ? null : status.Trim().ToLowerInvariant();
        if (normalizedStatus is not null && !ValidStatuses.Contains(normalizedStatus))
        {
            throw new InvalidOrderFilterException("status must be one of: open, delivered, cancelled.");
        }
        if (page < 1 || pageSize is < 1 or > 100)
        {
            throw new InvalidOrderFilterException("page must be at least 1 and pageSize must be between 1 and 100.");
        }

        var result = await _repository.GetOrdersAsync(
            new OrderFilter(supplierId, normalizedStatus, page, pageSize), cancellationToken);
        return new PagedOrderDto(
            result.Items.Select(ToDto).ToArray(), result.Page, result.PageSize,
            result.TotalCount, (int)Math.Ceiling(result.TotalCount / (double)result.PageSize));
    }

    public async Task<DeliveryResult> DeliverAsync(long id, DateTimeOffset deliveredDate, CancellationToken cancellationToken = default)
    {
        if (id <= 0)
        {
            return DeliveryResult.NotFound;
        }

        return await _repository.MarkAsDeliveredAsync(
            id, deliveredDate.ToUniversalTime().ToString("O"), cancellationToken);
    }

    private static OrderDto ToDto(OrderRecord order) => new(
        order.Id,
        order.SupplierId,
        order.SupplierName,
        order.Amount,
        order.Status,
        order.OrderDate,
        order.DueDate,
        order.DeliveredDate);
}
