using DAL;

namespace BL;

public interface IOrderService
{
    Task<PagedOrderDto> GetOrdersAsync(long? supplierId, string? status, int page = 1, int pageSize = 20, CancellationToken cancellationToken = default);

    Task<DeliveryResult> DeliverAsync(long id, DateTimeOffset deliveredDate, CancellationToken cancellationToken = default);
}
