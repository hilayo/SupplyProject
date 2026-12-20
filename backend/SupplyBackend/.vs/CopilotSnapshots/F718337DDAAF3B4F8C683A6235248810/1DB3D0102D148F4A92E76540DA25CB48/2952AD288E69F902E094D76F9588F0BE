using BL;
using DAL;
using Moq;

namespace SupplyBackend.Tests;

public class OrderServiceTests
{
    [Fact]
    public async Task GetOrdersAsync_ValidFilter_NormalizesStatusAndMapsResult()
    {
        var repository = new Mock<IOrderRepository>();
        var order = new OrderRecord(7, 12, "Supplier", 125.50m, "open", "2026-03-01", "2026-03-15", null);
        repository
            .Setup(x => x.GetOrdersAsync(It.IsAny<OrderFilter>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new PagedResult<OrderRecord>([order], 21, 2, 10));
        var service = new OrderService(repository.Object);

        var result = await service.GetOrdersAsync(12, " OPEN ", 2, 10);

        Assert.Equal(2, result.Page);
        Assert.Equal(10, result.PageSize);
        Assert.Equal(21, result.TotalCount);
        Assert.Equal(3, result.TotalPages);
        Assert.Equal(order.Id, Assert.Single(result.Items).Id);
        Assert.Equal(order.SupplierName, result.Items[0].SupplierName);
        repository.Verify(x => x.GetOrdersAsync(
            It.Is<OrderFilter>(filter => filter.SupplierId == 12 && filter.Status == "open" && filter.Page == 2 && filter.PageSize == 10),
            It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task GetOrdersAsync_InvalidStatus_ThrowsAndDoesNotQueryRepository()
    {
        var repository = new Mock<IOrderRepository>();
        var service = new OrderService(repository.Object);

        await Assert.ThrowsAsync<InvalidOrderFilterException>(
            () => service.GetOrdersAsync(null, "pending", 1, 20));

        repository.Verify(x => x.GetOrdersAsync(It.IsAny<OrderFilter>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task DeliverAsync_ExistingOpenOrder_ReturnsDelivered()
    {
        var repository = new Mock<IOrderRepository>();
        var deliveredDate = new DateTimeOffset(2026, 3, 10, 12, 30, 0, TimeSpan.FromHours(2));
        repository
            .Setup(x => x.MarkAsDeliveredAsync(5, deliveredDate.ToUniversalTime().ToString("O"), It.IsAny<CancellationToken>()))
            .ReturnsAsync(DeliveryResult.Delivered);
        var service = new OrderService(repository.Object);

        var result = await service.DeliverAsync(5, deliveredDate);

        Assert.Equal(DeliveryResult.Delivered, result);
        repository.Verify(x => x.MarkAsDeliveredAsync(
            5,
            "2026-03-10T10:30:00.0000000+00:00",
            It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task DeliverAsync_InvalidId_ReturnsNotFound()
    {
        var repository = new Mock<IOrderRepository>();
        var service = new OrderService(repository.Object);

        var result = await service.DeliverAsync(0, DateTimeOffset.UtcNow);

        Assert.Equal(DeliveryResult.NotFound, result);
        repository.Verify(x => x.MarkAsDeliveredAsync(
            It.IsAny<long>(), It.IsAny<string>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task DeliverAsync_OrderIsNotOpen_ReturnsNotOpen()
    {
        var repository = new Mock<IOrderRepository>();
        repository
            .Setup(x => x.MarkAsDeliveredAsync(9, It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(DeliveryResult.NotOpen);
        var service = new OrderService(repository.Object);

        var result = await service.DeliverAsync(9, DateTimeOffset.UtcNow);

        Assert.Equal(DeliveryResult.NotOpen, result);
        repository.Verify(x => x.MarkAsDeliveredAsync(
            9, It.IsAny<string>(), It.IsAny<CancellationToken>()), Times.Once);
    }
}
