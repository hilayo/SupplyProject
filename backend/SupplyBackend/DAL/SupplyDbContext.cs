using Microsoft.EntityFrameworkCore;

namespace DAL;

public sealed class SupplyDbContext : DbContext
{
    public SupplyDbContext(DbContextOptions<SupplyDbContext> options)
        : base(options)
    {
    }

    public DbSet<SupplierEntity> Suppliers => Set<SupplierEntity>();
    public DbSet<OrderEntity> Orders => Set<OrderEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<SupplierEntity>(entity =>
        {
            entity.ToTable("suppliers");
            entity.HasKey(supplier => supplier.Id);
            entity.Property(supplier => supplier.Id).HasColumnName("id");
            entity.Property(supplier => supplier.Name).HasColumnName("name").IsRequired();
        });

        modelBuilder.Entity<OrderEntity>(entity =>
        {
            entity.ToTable("orders");
            entity.HasKey(order => order.Id);
            entity.Property(order => order.Id).HasColumnName("id");
            entity.Property(order => order.SupplierId).HasColumnName("supplier_id");
            entity.Property(order => order.Amount).HasColumnName("amount");
            entity.Property(order => order.Status).HasColumnName("status").IsRequired();
            entity.Property(order => order.OrderDate).HasColumnName("order_date").IsRequired();
            entity.Property(order => order.DueDate).HasColumnName("due_date").IsRequired();
            entity.Property(order => order.DeliveredDate).HasColumnName("delivered_date");
            entity.HasOne(order => order.Supplier)
                .WithMany()
                .HasForeignKey(order => order.SupplierId);
        });
    }
}

public sealed class SupplierEntity
{
    public long Id { get; set; }
    public string Name { get; set; } = string.Empty;
}

public sealed class OrderEntity
{
    public long Id { get; set; }
    public long SupplierId { get; set; }
    public SupplierEntity Supplier { get; set; } = null!;
    public decimal Amount { get; set; }
    public string Status { get; set; } = string.Empty;
    public string OrderDate { get; set; } = string.Empty;
    public string DueDate { get; set; } = string.Empty;
    public string? DeliveredDate { get; set; }
}
