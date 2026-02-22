using System;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;

class Program
{
    static async Task Main(string[] args)
    {
        using var client = new HttpClient();
        var json = "{\"nome\": \"Cliente Teste Mobile\", \"email\": \"teste@mobile.com\", \"telefone\": \"11999999999\"}";
        var content = new StringContent(json, Encoding.UTF8, "application/json");
        var response = await client.PostAsync("http://localhost:5050/api/Auth/registro?senha=senha123", content);
        
        Console.WriteLine($"Status: {response.StatusCode}");
        
        var body = await response.Content.ReadAsStringAsync();
        Console.WriteLine($"Body: {body}");
    }
}
