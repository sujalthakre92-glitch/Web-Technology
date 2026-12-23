# 🌐 Client–Server Architecture

> **Part of:** *Unit I — How the Web Works*  
> **Source notes:** [`notes/01_unit_.md`](notes/01_unit_.md)  
> **Topic:** The fundamental request–response model on which the World Wide Web operates.

[![Web](https://img.shields.io/badge/topic-Client--Server-3B7DDD?style=flat-square)](#)
[![HTTP](https://img.shields.io/badge/protocol-HTTP%2FHTTPS-4CAF50?style=flat-square)](#)
[![Notes](https://img.shields.io/badge/source-Unit%20I%20Notes-yellow?style=flat-square)](notes/01_unit_.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](#-license)

---

## 📖 Table of Contents

- [Overview](#-overview)
- [The Two Participants](#-the-two-participants)
- [How It Works — Step by Step](#-how-it-works--step-by-step)
- [The Request–Response Cycle](#-the-requestresponse-cycle)
- [Key Characteristics](#-key-characteristics)
- [What Travels Between Client and Server](#-what-travels-between-client-and-server)
  - [URL Structure](#-url-structure)
  - [HTTP Methods](#-http-methods)
  - [HTTP Status Codes](#-http-status-codes)
- [How the Client Finds the Server — DNS](#-how-the-client-finds-the-server--dns)
- [What the Client Does with the Response](#-what-the-client-does-with-the-response)
- [Where Client and Server Live](#-where-client-and-server-live)
- [Quick Reference Cheat Sheet](#-quick-reference-cheat-sheet)
- [Glossary](#-glossary)
- [Further Reading](#-further-reading)
- [License](#-license)

---

## 🔭 Overview

The **client–server model** is the basic architecture on which the web operates. It describes a relationship in which one program — the **client** — asks for something, and another program — the **server** — provides it.

This single idea underpins every web page you load: your browser sends a request across the internet, a server somewhere answers it, and your browser turns the answer into pixels on your screen.

> **Why it matters:** Almost everything else in web technology — HTTP, URLs, DNS, browsers, backend frameworks, APIs — is built on top of this one relationship. Understanding it makes the rest of the stack click into place.

---

## 👥 The Two Participants

### Client

> Any device or program that **requests** a resource or service.

| Aspect | Detail |
|---|---|
| Definition | The party that initiates communication |
| Typical example | A web browser (Chrome, Firefox) running on a laptop or phone |
| Role | Sends the request; receives and renders the response |
| Can be | A browser, a mobile app, a `curl` command, another server calling an API |

### Server

> A computer (or a program on a computer) that **stores resources** — web pages, images, data — and **responds to requests** from clients.

| Aspect | Detail |
|---|---|
| Definition | The party that waits for and answers requests |
| Typical example | A machine running **Nginx** or **Apache**, hosting a website's files |
| Role | Receives the request, processes it, sends the response |
| Can also | Query a database, run backend code, call other services |

---

## 🔄 How It Works — Step by Step

1. The user types a URL (e.g. `https://example.com`) into the browser and presses **Enter**.
2. The browser **(client)** sends an **HTTP request** to the server that hosts `example.com`.
3. The **server processes** the request — it may fetch data from a database or run backend code.
4. The server sends back an **HTTP response**, usually containing HTML, CSS, JS, images, etc.
5. The browser receives the response and **renders** the web page on screen.

---

## 🔁 The Request–Response Cycle

```text
[Client / Browser]  --- HTTP Request  --->  [Server]
[Client / Browser]  <--- HTTP Response ---  [Server]
```

Expanded as a sequence:

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client (Browser)
    participant S as Server
    participant D as Database

    U->>C: Type URL + Enter
    C->>S: HTTP Request
    S->>D: Query data (optional)
    D-->>S: Result set (optional)
    S-->>C: HTTP Response (HTML, CSS, JS, images…)
    C->>U: Render page
```

---

## ⚙️ Key Characteristics

| Property | Behavior |
|---|---|
| **One-to-many** | A single server can handle requests from **many clients simultaneously** |
| **Request–response** | Communication is request–response: the **client always initiates**, the server responds |
| **Initiative** | The client asks first; the server never speaks unprompted *in the traditional model* |
| **Location-independent** | Client and server can be on the **same machine** (e.g. `localhost` during development) or on **different machines across the world** |
| **Stateless at the protocol level** | Each HTTP request is independent; HTTP itself does not remember previous requests |

> **Note on server push:** The classic model is strictly client-initiated. Technologies such as **WebSockets** allow servers to push data to clients too — but that is beyond this unit and is treated as an extension of the base model.

---

## 📦 What Travels Between Client and Server

Three things are worth knowing in detail because they are the vocabulary of every client–server conversation: **the address** (URL), **the verb** (HTTP method), and **the verdict** (status code).

### 🔗 URL Structure

A **URL (Uniform Resource Locator)** is the address used to locate a resource on the web.

```text
scheme://user:password@host:port/path?query#fragment
```

Example:

```text
https://www.example.com:443/products/shoes?color=red&size=9#reviews
```

| Part | Value in example | Meaning |
|---|---|---|
| **Scheme / Protocol** | `https` | Protocol used to access the resource (`http`, `https`, `ftp`, `mailto`, etc.) |
| **Host / Domain** | `www.example.com` | The server's address (domain name) |
| **Port** | `443` | Port number on the server (443 is the default for HTTPS, 80 for HTTP; often omitted because browsers assume defaults) |
| **Path** | `/products/shoes` | Specific location of the resource on the server, similar to a file path |
| **Query string** | `?color=red&size=9` | Extra parameters sent to the server, as `key=value` pairs separated by `&` |
| **Fragment** | `#reviews` | Refers to a specific section *within* the page — handled by the browser, **not sent to the server** |

**More examples**

| URL | What it shows |
|---|---|
| `https://www.google.com/search?q=web+development` | Query parameter `q` holds the search term |
| `http://localhost:3000/api/users/5` | Path parameter identifying user with id `5` |
| `mailto:contact@example.com` | Scheme used for opening an email client, not HTTP-based |

**Important notes**

- HTTP default port: **80**. HTTPS default port: **443**. These are usually hidden in the address bar because browsers apply them automatically.
- A domain name (e.g. `example.com`) is a human-readable stand-in for an **IP address** (e.g. `93.184.216.34`), resolved through **DNS** (see below).

### 🧾 HTTP Methods

**HTTP (HyperText Transfer Protocol)** defines how clients and servers communicate. It is a **request–response protocol**. Methods (also called *verbs*) indicate the action the client wants to perform on a resource.

| Method | Purpose | Example use case |
|---|---|---|
| **GET** | Retrieve data from the server. Should not change server state. | Loading a web page, fetching a list of products |
| **POST** | Send data to the server to create a new resource. | Submitting a signup form, creating a new blog post |
| **PUT** | Update/replace an existing resource completely. | Updating a full user profile |
| **PATCH** | Partially update an existing resource. | Changing only the email field of a user |
| **DELETE** | Remove a resource. | Deleting a user account |
| **HEAD** | Same as GET but returns only headers, no body. | Checking if a resource exists without downloading it |
| **OPTIONS** | Ask the server what methods/operations are supported for a resource. | Used in CORS preflight requests |

**What a GET request looks like**

```http
GET /products/shoes?color=red HTTP/1.1
Host: www.example.com
User-Agent: Mozilla/5.0
Accept: text/html
```

**What a POST request looks like**

```http
POST /api/login HTTP/1.1
Host: www.example.com
Content-Type: application/json

{
  "username": "avir",
  "password": "12345"
}
```

> **GET vs POST:** GET requests usually carry data through the URL (query string), while POST requests usually carry data in the request body.

### 🚦 HTTP Status Codes

The server includes a status code in **every response** to indicate the result of the request. Codes are grouped into five classes based on the first digit.

| Range | Class | Meaning |
|---|---|---|
| **1xx** | Informational | Request received, still processing |
| **2xx** | Success | Request was successfully received, understood, and processed |
| **3xx** | Redirection | Further action needed to complete the request |
| **4xx** | Client Error | Something is wrong with the request sent by the client |
| **5xx** | Server Error | Server failed to fulfil a valid request |

**Commonly used status codes**

| Code | Name | Meaning |
|---|---|---|
| **400** | Bad Request | Server could not understand the request due to invalid syntax |
| **401** | Unauthorized | Authentication required or failed |
| **403** | Forbidden | Client authenticated but does not have permission |
| **404** | Not Found | Resource does not exist on the server |
| **405** | Method Not Allowed | HTTP method used is not supported for this resource |
| **500** | Internal Server Error | Generic server-side failure |
| **502** | Bad Gateway | Server acting as a gateway received an invalid response from an upstream server |
| **503** | Service Unavailable | Server is temporarily overloaded or down for maintenance |

**Example scenarios**

- You visit `https://example.com/old-page`, which has moved. The server responds **301 Moved Permanently** with a `Location` header pointing to the new URL — the browser follows the redirect automatically.
- You try to access an admin page without logging in → **401 Unauthorized**.
- You request a page that does not exist → **404 Not Found**.

---

## 🧭 How the Client Finds the Server — DNS

Computers communicate using **IP addresses** (e.g. `142.250.183.14`), not domain names. **DNS (Domain Name System)** translates human-friendly domain names into IP addresses.

**Why DNS is needed**

- Humans remember names (`google.com`) easily but not numeric IP addresses.
- DNS acts like a **phone book / directory** for the internet.

**Resolution, step by step** (for `www.example.com`)

1. **Browser cache** — does the browser already know the IP from a recent visit?
2. **OS cache** — if not, the operating system checks its own DNS cache.
3. **Recursive resolver** — if not cached locally, the request goes to a DNS resolver (usually provided by your ISP, or a public resolver such as Google DNS `8.8.8.8`).
4. **Root DNS server** — does not know the exact IP, but points to the correct Top-Level Domain (TLD) server (e.g. `.com`).
5. **TLD DNS server** — the `.com` server points to the authoritative name server for `example.com`.
6. **Authoritative DNS server** — holds the actual DNS records for `example.com` and returns the IP address.
7. The resolver sends the IP address back to the browser.
8. The browser now sends an HTTP request **directly to that IP address**.

```text
Browser → OS cache → ISP Resolver → Root Server → TLD Server → Authoritative Server
Browser ←──────────────────────── IP Address returned ────────────────────────
```

**Common DNS record types**

| Record | Purpose |
|---|---|
| **A** | Maps a domain to an IPv4 address |
| **AAAA** | Maps a domain to an IPv6 address |
| **CNAME** | Maps a domain/subdomain to another domain name (alias) |
| **MX** | Specifies mail servers responsible for receiving email for the domain |
| **NS** | Specifies the authoritative name servers for the domain |
| **TXT** | Stores arbitrary text, often used for domain verification or SPF/DKIM records |

**Example**

- `example.com` has an **A** record pointing to `93.184.216.34`.
- `www.example.com` might be a **CNAME** pointing to `example.com`.

**Caching:** DNS results are cached at multiple levels (browser, OS, resolver) with a **Time To Live (TTL)** value to reduce repeated lookups and speed up browsing.

---

## 🎨 What the Client Does with the Response

Once the browser receives the HTML, CSS and JavaScript from the server, it must convert that raw text into pixels on the screen. This process is called the **rendering pipeline** (or **critical rendering path**).

| Step | What happens |
|---|---|
| **Parse HTML → DOM** | The browser reads the HTML and constructs a tree-like structure representing the page's elements and their nesting — the **Document Object Model** |
| **Parse CSS → CSSOM** | The browser reads CSS (external files, inline styles) and builds the **CSS Object Model** |
| *…continues* | The notes continue with style calculation, layout, paint and composite — the remaining stages of the pipeline |

> The DOM is the client's internal representation of the page. Everything that happens after the response arrives — rendering, scripting, user interaction — operates on this tree rather than on the raw HTML text.

---

## 💻 Where Client and Server Live

| Setup | Example | Notes |
|---|---|---|
| **Same machine** | `http://localhost:3000` | Typical during development; the server and browser share a host |
| **Different machines** | `https://example.com` | Production; the server may be in a data centre on another continent |
| **Many clients → one server** | A popular site | A single server can handle requests from many clients simultaneously |

The model does not care about physical location — `localhost` and a remote data centre are the same conversation, just over a different network path.

---

## 🧠 Quick Reference Cheat Sheet

```text
CLIENT                          SERVER
  │  ── HTTP Request ──────────▶  │
  │                                │  process request
  │                                │  (fetch DB / run code)
  │  ◀────────── HTTP Response ──  │
  │                                │
  ▼                                ▼
Render page                    Return HTML/CSS/JS/images
```

| Question | Answer |
|---|---|
| Who initiates? | The **client** |
| Who responds? | The **server** |
| What protocol? | **HTTP/HTTPS** |
| What carries the address? | **URL** (scheme + host + port + path + query + fragment) |
| What carries the action? | **HTTP method** (GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS) |
| What carries the outcome? | **HTTP status code** (1xx–5xx) |
| How is the server found? | **DNS** resolves the domain to an IP address |
| Default ports? | HTTP **80**, HTTPS **443** |
| Can they be on the same machine? | **Yes** — e.g. `localhost` during development |
| Is the model always client-initiated? | Yes in the traditional model; **WebSockets** allow server push as an extension |

---

## 📚 Glossary

| Term | Meaning |
|---|---|
| **Client** | Any device or program that requests a resource or service |
| **Server** | A computer or program that stores resources and responds to client requests |
| **HTTP** | HyperText Transfer Protocol — the request–response protocol of the web |
| **HTTPS** | HTTP secured with TLS; default port 443 |
| **Request** | The message a client sends to a server |
| **Response** | The message a server sends back to a client |
| **URL** | Uniform Resource Locator — the address of a resource on the web |
| **DNS** | Domain Name System — translates domain names into IP addresses |
| **IP address** | A numeric identifier for a device on a network |
| **TTL** | Time To Live — how long a DNS record may be cached |
| **DOM** | Document Object Model — the browser's tree representation of an HTML page |
| **WebSocket** | A protocol that allows a server to push data to a client after the connection is established |
| **CORS preflight** | An `OPTIONS` request the browser sends to check whether a cross-origin request is allowed |

---

## 🔗 Further Reading

- **Source notes:** [`notes/01_unit_.md`](notes/01_unit_.md) — *Unit I: How the Web Works*
- **MDN — HTTP:** <https://developer.mozilla.org/en-US/docs/Web/HTTP>
- **MDN — HTTP status codes:** <https://developer.mozilla.org/en-US/docs/Web/HTTP/Status>
- **MDN — DNS:** <https://developer.mozilla.org/en-US/docs/Glossary/DNS>
- **RFC 9110 — HTTP Semantics:** <https://www.rfc-editor.org/rfc/rfc9110>
- **RFC 1034 — Domain Names:** <https://www.rfc-editor.org/rfc/rfc1034>

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.

```
MIT License

Copyright (c) 2025 <your-name>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```