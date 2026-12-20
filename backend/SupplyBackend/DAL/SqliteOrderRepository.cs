using Microsoft.EntityFrameworkCore;

namespace DAL;

public sealed class SqliteOrderRepository : IOrderRepository
{
    private readonly SupplyDbContext _dbContext;

    public SqliteOrderRepository(SupplyDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PagedResult<OrderRecord>> GetOrdersAsync(
        OrderFilter filter,
        CancellationToken cancellationToken = default)
    {
        var query = _dbContext.Orders.AsNoTracking()
            .Include(order => order.Supplier)
            .Where(order => filter.SupplierId == null || order.SupplierId == filter.SupplierId)
            .Where(order => filter.Status == null || order.Status == filter.Status)
            .OrderBy(order => order.Id);
        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query.Skip((filter.Page - 1) * filter.PageSize).Take(filter.PageSize)
            .Select(order => new OrderRecord(
                order.Id, order.SupplierId, order.Supplier.Name, order.Amount,
                order.Status, order.OrderDate, order.DueDate, order.DeliveredDate))
            .ToArrayAsync(cancellationToken);
        return new PagedResult<OrderRecord>(items, totalCount, filter.Page, filter.PageSize);
    }

    public async Task<OrderRecord?> GetByIdAsync(long id, CancellationToken cancellationToken = default)
        => await _dbContext.Orders.AsNoTracking()
            .Include(order => order.Supplier)
            .Where(order => order.Id == id)
            .Select(order => new OrderRecord(
                order.Id, order.SupplierId, order.Supplier.Name, order.Amount,
                order.Status, order.OrderDate, order.DueDate, order.DeliveredDate))
            .SingleOrDefaultAsync(cancellationToken);

    public async Task<DeliveryResult> MarkAsDeliveredAsync(
        long id,
        string deliveredDate,
        CancellationToken cancellationToken = default)
    {
        var order = await _dbContext.Orders
            .SingleOrDefaultAsync(order => order.Id == id, cancellationToken);
        if (order is null)
        {
            return DeliveryResult.NotFound;
        }

        if (order.Status != "open")
        {
            return DeliveryResult.NotOpen;
        }

        order.Status = "delivered";
        order.DeliveredDate = deliveredDate;
        await _dbContext.SaveChangesAsync(cancellationToken);
        return DeliveryResult.Delivered;
    }
}
