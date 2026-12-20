using Microsoft.EntityFrameworkCore;

namespace DAL;

public sealed class SqliteDatabaseInitializer
{
    private readonly SupplyDbContext _dbContext;

    public SqliteDatabaseInitializer(SupplyDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public Task InitializeAsync(CancellationToken cancellationToken = default)
        => _dbContext.Database.EnsureCreatedAsync(cancellationToken);
}
