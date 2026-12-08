using Application.Interfaces;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Text;
using System.Threading.Tasks;

//public class EmailService : IEmailService
//{
//    public async Task SendCredentialsAsync(string email, string username, string password)
//    {
//        var smtp = new SmtpClient("smtp.gmail.com")
//        {
//            Port = 587,
//            Credentials = new NetworkCredential("yourEmail@gmail.com", "yourAppPassword"),
//            EnableSsl = true,
//        };

//        var message = new MailMessage
//        {
//            From = new MailAddress("yourEmail@gmail.com"),
//            Subject = "Your Account Credentials",
//            Body = $"Username: {username}\nPassword: {password}",
//            IsBodyHtml = false
//        };

//        message.To.Add(email);

//        await smtp.SendMailAsync(message);
//    }
//}


using Microsoft.Extensions.Configuration;


namespace Infrastructure.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;

        public EmailService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task SendEmployeeCredentials(string email, string username, string password)
        {
            var smtpEmail = _configuration["EmailSettings:Email"];
            var smtpPassword = _configuration["EmailSettings:Password"];

            var smtpClient = new SmtpClient("smtp.gmail.com")
            {
                Port = 587,
                UseDefaultCredentials = false,
                EnableSsl = true,
                Credentials = new NetworkCredential(smtpEmail, smtpPassword)
            };

            var mailMessage = new MailMessage
            {
                From = new MailAddress(smtpEmail!),
                Subject = "CareConnect Account Credentials",

                Body =
                $"Welcome To CareConnect\n\n" +
                $"Your account has been accepted.\n\n" +
                $"Username: {username}\n" +
                $"Password: {password}\n\n" +
                $"Please change your password after login.",

                IsBodyHtml = false
            };

            mailMessage.To.Add(email);
            var x= smtpEmail;
            var c= smtpPassword;
            await smtpClient.SendMailAsync(mailMessage);
        }
    }
}