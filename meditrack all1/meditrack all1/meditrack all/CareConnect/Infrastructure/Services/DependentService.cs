using Application.DTOs.Booking;
using Application.Interfaces;
using Domain.Models;
using Infrastructure.DataContext;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class DependentService : IDependentService
{
    private readonly CareConnectContext _context;

    public DependentService(CareConnectContext context)
    {
        _context = context;
    }

    public async Task<List<DependentDto>> GetDependentsAsync(string clientUserId)
    {
        return await _context.ClientDependentRecords
            .Where(x => x.ClientUserId == clientUserId && x.IsActive)
            .OrderBy(x => x.Name)
            .Select(x => new DependentDto
            {
                Id = x.Id,
                Name = x.Name,
                Relation = x.Relation,
                Age = x.Age,
                Gender = x.Gender
            })
            .ToListAsync();
    }

    public async Task<DependentDto?> CreateDependentAsync(string clientUserId, CreateDependentDto dto)
    {
        var entity = new ClientDependentRecord
        {
            ClientUserId = clientUserId,
            Name = dto.Name,
            Relation = dto.Relation,
            Age = dto.Age,
            Gender = dto.Gender,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        _context.ClientDependentRecords.Add(entity);
        await _context.SaveChangesAsync();

        return new DependentDto
        {
            Id = entity.Id,
            Name = entity.Name,
            Relation = entity.Relation,
            Age = entity.Age,
            Gender = entity.Gender
        };
    }

    public async Task<bool> DeleteDependentAsync(string clientUserId, int dependentId)
    {
        var dep = await _context.ClientDependentRecords
            .FirstOrDefaultAsync(x => x.Id == dependentId && x.ClientUserId == clientUserId);
        if (dep == null) return false;

        dep.IsActive = false;
        await _context.SaveChangesAsync();
        return true;
    }
}
