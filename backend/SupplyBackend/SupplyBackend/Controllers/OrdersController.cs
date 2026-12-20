using System.ComponentModel.DataAnnotations;
using BL;
using DAL;
using Microsoft.AspNetCore.Mvc;

namespace SupplyBackend.Controllers;

[ApiController]
[Route("api/orders")]
public sealed class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpGet]
    public async Task<ActionResult<PagedOrderDto>> GetOrders(
        [FromQuery, Range(1, long.MaxValue, ErrorMessage = "supplierId must be greater than zero.")] long? supplierId,
        [FromQuery, RegularExpression("^\\s*$|^(?i:open|delivered|cancelled)$", ErrorMessage = "status must be one of: open, delivered, cancelled.")] string? status,
        [FromQuery, Range(1, int.MaxValue, ErrorMessage = "page must be at least 1.")] int page = 1,
        [FromQuery, Range(1, 100, ErrorMessage = "pageSize must be between 1 and 100.")] int pageSize = 20,
        CancellationToken cancellationToken = default)
    {
        return Ok(await _orderService.GetOrdersAsync(supplierId, status, page, pageSize, cancellationToken));
    }

    [HttpPost("{id:long}/deliver")]
    public async Task<IActionResult> Deliver(
        [Range(1, long.MaxValue, ErrorMessage = "Order id must be greater than zero.")] long id,
        [FromBody] DeliverOrderRequest request,
        CancellationToken cancellationToken)
    {
        if (request.DeliveredDate is not DateTimeOffset deliveredDate || deliveredDate == default)
        {
            return BadRequest(new { error = "DeliveredDate is required and must be a valid date." });
        }

        var result = await _orderService.DeliverAsync(id, deliveredDate, cancellationToken);
        return result switch
        {
            DeliveryResult.Delivered => NoContent(),
            DeliveryResult.NotFound => NotFound(new { error = $"Order {id} was not found." }),
            DeliveryResult.NotOpen => Conflict(new { error = $"Order {id} is not open and cannot be delivered." }),
            _ => StatusCode(StatusCodes.Status500InternalServerError)
        };
    }
}
