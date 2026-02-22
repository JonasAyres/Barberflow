FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 5050

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copiar todos os csproj e restaurar dependências
COPY src/BarberFlow.Domain/BarberFlow.Domain.csproj src/BarberFlow.Domain/
COPY src/BarberFlow.Application/BarberFlow.Application.csproj src/BarberFlow.Application/
COPY src/BarberFlow.Infrastructure/BarberFlow.Infrastructure.csproj src/BarberFlow.Infrastructure/
COPY src/BarberFlow.API/BarberFlow.API.csproj src/BarberFlow.API/

RUN dotnet restore src/BarberFlow.API/BarberFlow.API.csproj

# Copiar todo o código e publicar
COPY . .
RUN dotnet publish src/BarberFlow.API/BarberFlow.API.csproj -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:5050
ENV ASPNETCORE_ENVIRONMENT=Production
ENTRYPOINT ["dotnet", "BarberFlow.API.dll"]
