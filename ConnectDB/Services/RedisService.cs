using StackExchange.Redis;
using System.Threading.Tasks;

namespace ConnectDB.Services
{
    public interface IRedisService
    {
        Task<bool> AcquireLockAsync(string key, string value, System.TimeSpan expiration);
        Task ReleaseLockAsync(string key, string value);
        Task<long> DecrementAsync(string key);
        Task SetValueAsync(string key, string value, System.TimeSpan? expiry = null);
        Task<string> GetValueAsync(string key);
    }

    public class RedisService : IRedisService
    {
        private readonly IConnectionMultiplexer _redis;
        private readonly IDatabase _db;

        public RedisService(IConnectionMultiplexer redis)
        {
            _redis = redis;
            _db = _redis.GetDatabase();
        }

        public async Task<bool> AcquireLockAsync(string key, string value, System.TimeSpan expiration)
        {
            return await _db.StringSetAsync(key, value, expiration, When.NotExists);
        }

        public async Task ReleaseLockAsync(string key, string value)
        {
            var script = @"
                if redis.call('get', KEYS[1]) == ARGV[1] then
                    return redis.call('del', KEYS[1])
                else
                    return 0
                end";
            await _db.ScriptEvaluateAsync(script, new RedisKey[] { key }, new RedisValue[] { value });
        }

        public async Task<long> DecrementAsync(string key)
        {
            return await _db.StringDecrementAsync(key);
        }

        public async Task SetValueAsync(string key, string value, System.TimeSpan? expiry = null)
        {
            if (expiry.HasValue)
                await _db.StringSetAsync(key, value, expiry.Value);
            else
                await _db.StringSetAsync(key, value);
        }

        public async Task<string> GetValueAsync(string key)
        {
            return await _db.StringGetAsync(key);
        }
    }
}
