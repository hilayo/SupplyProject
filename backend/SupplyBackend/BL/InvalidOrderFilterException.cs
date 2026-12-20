namespace BL;

public sealed class InvalidOrderFilterException : Exception
{
    public InvalidOrderFilterException(string message) : base(message)
    {
    }
}
