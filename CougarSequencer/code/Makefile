SRC_DIR   := cppFiles
BUILD_DIR := build
SRCS      := server.cpp greeter.cpp register.cpp login.cpp changeUserPass.cpp deleteUser.cpp createProject.cpp deleteProject.cpp openProject.cpp saveProject.cpp changeProject.cpp getSongName.cpp encrypt.cpp googleAuth.cpp
OBJS      := $(addprefix $(BUILD_DIR)/, $(SRCS:.cpp=.o))
DEPS      := $(OBJS:.o=.d)
TARGET    := compiled
PORT      := 18080
URL       := http://localhost:$(PORT)/

UNAME := $(shell uname -s)

ifeq ($(UNAME),Darwin)
    OPEN     := open
    CXXFLAGS := -std=c++20 -I$(SRC_DIR) -DASIO_NO_DEPRECATED=0 -I/opt/homebrew/include
    LDFLAGS  := -L/opt/homebrew/lib -L/opt/homebrew/opt/libpq/lib
else
    OPEN     := explorer.exe
    CXXFLAGS := -std=c++17 -I$(SRC_DIR)
    LDFLAGS  :=
endif

CXXFLAGS += -Wall -Wextra -MMD -MP
LDLIBS   := -lpqxx -lpq -lpthread -lcurl

ifdef DEBUG
    CXXFLAGS += -g -O0 -fsanitize=address,undefined
    LDFLAGS  += -fsanitize=address,undefined
endif

# Link step: .o files -> executable
$(TARGET): $(OBJS)
	$(CXX) $(OBJS) $(LDFLAGS) $(LDLIBS) -o $@

# Compile step: one .cpp -> one .o
$(BUILD_DIR)/%.o: $(SRC_DIR)/%.cpp
	@mkdir -p $(BUILD_DIR)
	$(CXX) $(CXXFLAGS) -c $< -o $@

# make download -> installs libpqxx, nlohmann-json, libcurl (and a compiler)
download:
ifeq ($(UNAME),Darwin)
	@command -v brew >/dev/null || { echo "Install Homebrew first: https://brew.sh"; exit 1; }
	brew install libpqxx nlohmann-json curl pkg-config
else ifneq ($(shell command -v apt-get 2>/dev/null),)
	sudo apt-get update
	sudo apt-get install -y build-essential pkg-config libpqxx-dev nlohmann-json3-dev libcurl4-openssl-dev
else ifneq ($(shell command -v dnf 2>/dev/null),)
	sudo dnf install -y gcc-c++ pkgconf-pkg-config libpqxx-devel json-devel libcurl-devel
else ifneq ($(shell command -v pacman 2>/dev/null),)
	sudo pacman -S --needed --noconfirm base-devel pkgconf libpqxx nlohmann-json curl
else
	@echo "Unsupported system: install libpqxx, nlohmann-json, and libcurl manually."; exit 1
endif

# # make download-postgres
# download-postgres:
# ifeq ($(UNAME),Darwin)
# 	brew install postgresql@16
# 	brew services start postgresql@16
# else ifneq ($(shell command -v apt-get 2>/dev/null),)
# 	sudo apt-get install -y postgresql postgresql-contrib
# 	sudo service postgresql start || sudo systemctl start postgresql
# else ifneq ($(shell command -v dnf 2>/dev/null),)
# 	sudo dnf install -y postgresql-server postgresql-contrib
# else
# 	sudo pacman -S --needed --noconfirm postgresql
# endif

clean:
	rm -rf $(BUILD_DIR) $(TARGET)

test: $(TARGET)
	./$(TARGET)

run: $(TARGET)
	@echo "Opening $(OPEN) $(URL)"
	@(sleep 1 && $(OPEN) $(URL)) &
	./$(TARGET)

.PHONY: clean run test download #download-postgres

-include $(DEPS)
