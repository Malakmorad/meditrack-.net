using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Identity
{
    public class ApplicationIdentityDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
    {
        public AppDbContext CreateDbContext(string[] args)
        {
            var optionbuilder = new DbContextOptionsBuilder<AppDbContext>();
            // optionbuilder.UseSqlServer("Server=.;Database=Antic;Trusted_Connection=True;TrustServerCertificate=True");
            optionbuilder.UseSqlServer("Server=.;Database=CareConnect;Trusted_Connection=True;TrustServerCertificate=True");

            return new AppDbContext(optionbuilder.Options);
        }
    }

}
